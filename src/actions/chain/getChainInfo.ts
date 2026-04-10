import type { RequestFn, ChainInfo } from '../../types'

/**
 * Get chain information
 * @param request Request function
 * @returns {Promise<ChainInfo>} Chain information
 */
export async function getChainInfo(request: RequestFn): Promise<ChainInfo> {
  return request('GET', 'getChainInfo')
}
