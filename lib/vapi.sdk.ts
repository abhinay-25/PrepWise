import Vapi from "@vapi-ai/web";

let vapiInstance: Vapi | null = null;

export const getVapi = (): Vapi | null => {
  if (typeof window === "undefined") return null;
  if (!vapiInstance) {
    vapiInstance = new Vapi(process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN!);
  }
  return vapiInstance;
};
