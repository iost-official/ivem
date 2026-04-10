import type { RequestFn, RamInfo } from "../../types";

/**
 * Get chain information
 * @param request Request function
 * @returns {Promise<RamInfo>} Chain information
 */
export async function getRAMInfo(request: RequestFn): Promise<RamInfo> {
  return request("GET", "getRAMInfo");
}
