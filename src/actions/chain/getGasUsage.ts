/**
 * Get estimated gas consumption
 * @returns {number}
 */

export async function getGasUsage(
  actionName: "transfer" | "newAccount"
): Promise<number> {
  switch (actionName) {
    case "transfer":
      return 7800;
    case "newAccount":
      return 115000;
  }
}
