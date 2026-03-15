/**
 * PTT OR SOAP API Client
 * Fetches Thai retail fuel prices from PTT Oil and Retail Business Public Company Limited
 */

import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';
import type { FuelPrice, LatestRetail } from '../src/lib/types';

const PTT_SOAP_ENDPOINT = 'https://orapiweb.pttor.com/oilservice/OilPrice.asmx';
const SOAP_ACTION = 'http://www.pttor.com/GetOilPrice';

interface PTTSoapResponse {
  'soap:Envelope': {
    'soap:Body': {
      GetOilPriceResponse: {
        GetOilPriceResult: {
          diffgram: {
            NewDataSet: {
              Table: Array<{
                Oil_Type: string;
                Oil_Type_EN: string;
                Price: string;
                Unit: string;
                Date: string;
              }>;
            };
          };
        };
      };
    };
  };
}

/**
 * Build SOAP envelope for GetOilPrice request
 */
function buildSoapEnvelope(language: 'th' | 'en', date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();

  return `<?xml version="1.0" encoding="utf-8"?>
<soap12:Envelope
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:xsd="http://www.w3.org/2001/XMLSchema"
  xmlns:soap12="http://www.w3.org/2003/05/soap-envelope">
  <soap12:Body>
    <GetOilPrice xmlns="http://www.pttor.com">
      <Language>${language}</Language>
      <DD>${dd}</DD>
      <MM>${mm}</MM>
      <YYYY>${yyyy}</YYYY>
    </GetOilPrice>
  </soap12:Body>
</soap12:Envelope>`;
}

/**
 * Parse PTT SOAP response to extract fuel prices
 */
function parsePTTResponse(xmlData: string, language: 'th' | 'en'): FuelPrice[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    textNodeName: '#text',
  });

  const parsed: PTTSoapResponse = parser.parse(xmlData);

  try {
    const tables =
      parsed['soap:Envelope']['soap:Body'].GetOilPriceResponse.GetOilPriceResult.diffgram.NewDataSet
        .Table;

    return tables.map((table) => ({
      id: normalizeFuelId(table.Oil_Type_EN || table.Oil_Type),
      name_th: table.Oil_Type,
      name_en: table.Oil_Type_EN || table.Oil_Type,
      price: parseFloat(table.Price) || 0,
      unit: table.Unit || 'THB/L',
    }));
  } catch (error) {
    console.error('Error parsing PTT SOAP response:', error);
    return [];
  }
}

/**
 * Normalize fuel ID from English name
 */
function normalizeFuelId(nameEn: string): string {
  const idMap: Record<string, string> = {
    'Benzene 95': 'benzene95',
    'Gasohol 95': 'gasohol95',
    'Gasohol 91': 'gasohol91',
    'Gasohol E20': 'gasoholE20',
    'Gasohol E85': 'gasoholE85',
    'Diesel B7': 'dieselB7',
    'Diesel B20': 'dieselB20',
    'Premium Diesel': 'premiumDiesel',
    NGV: 'ngv',
  };

  for (const [name, id] of Object.entries(idMap)) {
    if (nameEn.includes(name)) {
      return id;
    }
  }

  // Fallback: create ID from lowercase with underscores
  return nameEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

/**
 * Fetch fuel prices from PTT OR SOAP API
 */
export async function fetchPTTPrices(
  language: 'th' | 'en' = 'th',
  date: Date = new Date()
): Promise<LatestRetail | null> {
  const soapEnvelope = buildSoapEnvelope(language, date);

  try {
    const response = await axios.post(PTT_SOAP_ENDPOINT, soapEnvelope, {
      headers: {
        'Content-Type': 'application/soap+xml; charset=utf-8',
        SOAPAction: SOAP_ACTION,
      },
      timeout: 30000,
    });

    const fuels = parsePTTResponse(response.data, language);

    if (fuels.length === 0) {
      console.warn('No fuel prices returned from PTT API');
      return null;
    }

    return {
      date: date.toISOString().split('T')[0],
      source: 'PTT OR',
      fuels,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('PTT API request failed:', error.message);
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data?.substring(0, 500));
      }
    } else {
      console.error('PTT API error:', error);
    }
    return null;
  }
}

/**
 * Get fuel prices with fallback to previous day
 */
export async function fetchPTTPricesWithFallback(
  maxRetries: number = 7
): Promise<LatestRetail | null> {
  const today = new Date();

  for (let i = 0; i < maxRetries; i++) {
    const tryDate = new Date(today);
    tryDate.setDate(today.getDate() - i);

    // Skip weekends (Saturday = 6, Sunday = 0)
    const dayOfWeek = tryDate.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      continue;
    }

    console.log(`Fetching PTT prices for ${tryDate.toISOString().split('T')[0]}...`);
    const result = await fetchPTTPrices('th', tryDate);

    if (result && result.fuels.length > 0) {
      return result;
    }
  }

  console.error('Failed to fetch PTT prices after multiple retries');
  return null;
}

// Export for CLI usage
export default { fetchPTTPrices, fetchPTTPricesWithFallback };
