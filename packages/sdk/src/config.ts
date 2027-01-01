/** Where the contracts live. */
export interface LevykeepConfig {
  rpcUrl: string;
  networkPassphrase: string;
  registry: string;
  fund: string;
  works: string;
  /** Address of the native XLM token contract on this network. */
  nativeToken: string;
}

export const TESTNET: LevykeepConfig = {
  rpcUrl: "https://soroban-testnet.stellar.org",
  networkPassphrase: "Test SDF Network ; September 2015",
  registry: "CB7QF5Q6CB5PAKBSARFSPPFDIW7WMSJDLJK3LTX5EYONKASP3DLCJSV2",
  fund: "CCHDV6ZQPQVZITQISTAATMV3YJVFFPSXFGHNX6XJVI7ASSXMVPTAHQPX",
  works: "CCWKX4R7NDV2FTJYUIT3SSXACIE5EJ7PMQLCKXHA2FP35OVQSEV2XFIS",
  nativeToken: "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC",
};
