import type { RequestFn, NodeInfo } from '../../types'

/**
 * Get node information
 * @param {RequestFn} request - Request function
 * @returns {Promise<NodeInfo>} Node information
 */
export async function getNodeInfo(request: RequestFn): Promise<NodeInfo> {
  return request("GET", "getNodeInfo");
}
