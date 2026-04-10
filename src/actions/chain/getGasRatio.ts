import type { RequestFn, GasRatioInfo } from '../../types'
/**
 * Get current Gas rate
 * @returns {promise<GasRatioInfo>}
 */
export async function getGasRatio(request: RequestFn): Promise<GasRatioInfo> {
  return request('GET', 'getGasRatio')
}
