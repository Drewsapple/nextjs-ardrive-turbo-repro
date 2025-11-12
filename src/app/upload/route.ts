import { NextResponse } from "next/server";
import "server-only";
import { Wallet } from "ethers";

const key =
  "0xdc6d4560ba9f3a1432e6ae12b0f91589542cd42752b94247f828ee8459fa62a1"; // throwaway key for testing only

const wallet = new Wallet(key);

export async function GET() {
  // Return the public key in uncompressed format as a hex string
  // Remove "0x" prefix but keep the "04" prefix byte that indicates uncompressed key
  // This matches what TypedEthereumSigner.publicKey.toString("hex") returns
  return NextResponse.json({ publicKey: wallet.signingKey.publicKey.slice(2) });
}

export async function POST(req: Request) {
  if (!req.body) throw new Error("No body on request");

  const body = (await req.json()) as {
    signatureData: string;
    rawBytes?: boolean;
  };

  if (!body?.signatureData)
    return NextResponse.json(
      { error: "Request has no signatureData" },
      { status: 400 }
    );

  // If isHex flag is set, parse as hex; otherwise treat as UTF-8 string
  const signatureData = body.rawBytes
    ? Buffer.from(body.signatureData, "hex")
    : body.signatureData;

  // ethers.js signMessage handles both string and Uint8Array properly
  // For strings, it applies EIP-191 message signing with UTF-8 encoding
  // For Uint8Arrays, it applies EIP-191 with the raw bytes
  const signature = await wallet.signMessage(signatureData);
  console.log("Generated signature:", signature);

  return NextResponse.json({ signature });
}
