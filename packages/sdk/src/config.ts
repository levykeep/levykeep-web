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
  registry: "CDJVEF7DUAK4ACGMGDG3WSXKISA5PQYWV5BB5TLO3EGLGEGPJ3VU2BIC",
  fund: "CCSPFI527FX3SLKLWU6B2FEQB72QCSAOSEAVAJWFEEGMCS4BIQSGJ5EH",
  works: "CA47KIN3WPW3CYZFNIP3TCARL4KOPDLR6PGMVE7KGFDCMFWKPYRVM5CG",
  nativeToken: "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC",
};
