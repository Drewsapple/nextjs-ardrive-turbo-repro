"use client";

import {
  EthereumWalletAdapter,
  type EthereumWalletSigner,
  TurboFactory,
} from "@ardrive/turbo-sdk/web";

const uploadEndpoint = "/upload";

const getPubKey = async () => {
  const { publicKey } = await fetch(uploadEndpoint).then((res) => res.json());
  return publicKey;
};

const turbo = TurboFactory.authenticated({
  token: "base-usdc",
  walletAdapter: {
    getSigner: () => {
      return {
        signMessage: async (_message: string | Uint8Array) => {
          const rawBytes = typeof _message !== "string";
          const message = rawBytes
            ? Buffer.from(_message).toString("hex")
            : _message;
          const res = await fetch(uploadEndpoint, {
            method: "POST",
            body: JSON.stringify({ signatureData: message, rawBytes }),
          });
          const { signature } = (await res.json()) as {
            signature: `0x${string}`;
          };
          return signature;
        },
        // eslint-disable-next-line @typescript-eslint/require-await, @typescript-eslint/no-unused-vars
        sendTransaction: async (tx) => {
          throw new Error("Not implemented");
        },
        provider: {
          // For EVM wallets
          getPublicKey: getPubKey,
          getSigner: () => {
            return {
              getAddress: getPubKey,
              _signTypedData: async (
                _domain: never,
                _types: never,
                message: {
                  address: string;
                  "Transaction hash": Uint8Array;
                }
              ) => {
                const convertedMsg = Buffer.from(
                  message["Transaction hash"]
                ).toString("hex");
                const res = await fetch(uploadEndpoint, {
                  method: "POST",
                  body: JSON.stringify({
                    signatureData: convertedMsg,
                    rawBytes: true,
                  }),
                });
                const { signature } = (await res.json()) as {
                  signature: `0x${string}`;
                };
                return signature;
              },
            };
          },
          // eslint-disable-next-line @typescript-eslint/no-empty-function
          _ready: () => {},
        } as unknown as ReturnType<
          EthereumWalletAdapter["getSigner"]
        >["provider"],
      } as EthereumWalletSigner;
    },
  },
});

export function UploadComponent() {
  return (
    <div>
      <p className="text-sm text-center sm:text-left">Turbo</p>
      <button
        className="mt-2 rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 sm:w-auto"
        onClick={async () => {
          const response = await turbo.upload({
            data: new Blob(["Hello, ArDrive Turbo!"], { type: "text/plain" }),
          });
          console.log("Turbo Response", response);
          alert(`Your Turbo file is: ${response.id}`);
        }}
      >
        Test turbo upload
      </button>
    </div>
  );
}
