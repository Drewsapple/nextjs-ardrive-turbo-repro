"use client";

import { type EthereumWalletSigner, TurboFactory } from "@ardrive/turbo-sdk";

const uploadEndpoint = "/upload";

const turbo = TurboFactory.authenticated({
  token: "base-usdc",
  walletAdapter: {
    getSigner: () => {
      return {
        signMessage: async (_message: string | Uint8Array) => {
          const message =
            typeof _message === "string"
              ? _message
              : Buffer.from(_message).toString("hex");
          const res = await fetch(uploadEndpoint, {
            method: "POST",
            body: JSON.stringify({ signatureData: message }),
          });
          const { signature } = (await res.json()) as { signature: string };
          return signature;
        },
        // eslint-disable-next-line @typescript-eslint/require-await, @typescript-eslint/no-unused-vars
        sendTransaction: async (tx) => {
          throw new Error("Not implemented");
        },
      } as unknown as EthereumWalletSigner;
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
          const response = await turbo.upload({ data: "Hello, world!" });
          console.log("Turbo Response", response);
          alert(`Your Turbo file is: ${response.id}`);
        }}
      >
        Test turbo upload
      </button>
    </div>
  );
}
