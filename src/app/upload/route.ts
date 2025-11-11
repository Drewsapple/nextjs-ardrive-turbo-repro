import { NextResponse } from "next/server";
import "server-only";
import { TypedEthereumSigner } from "@dha-team/arbundles";
const key =
  "0xdc6d4560ba9f3a1432e6ae12b0f91589542cd42752b94247f828ee8459fa62a1"; // throwaway key for testing only

/**
 *
 * @returns A signed version of the data, signatureData, as sent by the client.
 */
export async function signDataOnServer(signatureData: Buffer): Promise<Buffer> {
  const signer = new TypedEthereumSigner(key);

  return Buffer.from(await signer.sign(signatureData));
}

export function getPubKey() {
  const publicKey = new TypedEthereumSigner(key).publicKey.toString("hex");
  return publicKey;
}

export async function GET() {
  return NextResponse.json({ pubKey: getPubKey() });
}

export async function POST(req: Request) {
  if (!req.body) throw new Error("No body on request");

  const body = (await req.json()) as { signatureData: `0x${string}` };

  if (!body?.signatureData)
    return NextResponse.json(
      { error: "Request has no signatureData" },
      { status: 400 }
    );

  const signatureData = Buffer.from(body.signatureData, "hex");
  const signature = await signDataOnServer(signatureData);

  return NextResponse.json({ signature: `0x${signature.toString("hex")}` });
}
