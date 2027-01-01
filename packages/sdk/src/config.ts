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
  registry: "CDHPQ6NSROU5P3I2X7RDRQDXOYFY3ACQFCVXASDKVOW3DV64VNV6HXUV",
  fund: "CD2WKBOV24UJMFWI5E6TC7JXQP5N3KOLGO4P7XWN6CIIK2RMDB3LBTJ7",
  works: "CB3TZTFJIGX4KUIEGU6EUSQPWOOEQ7TESCPI733A6G7QIPOSHDXD2JFF",
  nativeToken: "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC",
};
