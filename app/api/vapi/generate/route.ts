import { generateText } from "ai";
import { groq } from "@ai-sdk/groq";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

// Type for the direct POST body (when called directly by tests or backend)
interface DirectGenerateBody {
  type: string;
  role: string;
  level: string;
  techstack: string;
  amount: number;
  userid: string;
}

// Type for the Vapi server tool call payload
interface VapiToolCallMessage {
  message: {
    type: "tool-calls";
    toolCallList: Array<{
      id: string;
      type: "function";
      function: {
        name: string;
        arguments: {
          type: string;
          role: string;
          level: string;
          techstack: string;
          amount: number;
          userid: string;
        };
      };
    }>;
  };
}

async function generateInterview(params: {
  type: string;
  role: string;
  level: string;
  techstack: string;
  amount: number;
  userid: string;
}): Promise<{ success: boolean; error?: unknown }> {
  const { type, role, level, techstack, amount, userid } = params;

  const { text: questionsText } = await generateText({
    model: groq("llama-3.3-70b-versatile"),
    prompt: `Prepare questions for a job interview.
        The job role is ${role}.
        The job experience level is ${level}.
        The tech stack used in the job is: ${techstack}.
        The focus between behavioural and technical questions should lean towards: ${type}.
        The amount of questions required is: ${amount}.
        
        CRITICAL INSTRUCTION: Return ONLY a valid JSON array of strings containing the questions. Do NOT return any markdown formatting, backticks, or other text.
        Example format: ["Question 1", "Question 2", "Question 3"]
    `,
  });

  const interview = {
    role,
    type,
    level,
    techstack: techstack.split(",").map((s: string) => s.trim()),
    questions: JSON.parse(questionsText),
    userId: userid,
    finalized: true,
    coverImage: getRandomInterviewCover(),
    createdAt: new Date().toISOString(),
  };

  await db.collection("interviews").add(interview);

  return { success: true };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // --- Handle Vapi Server Tool Call format ---
    // Vapi sends: { message: { type: "tool-calls", toolCallList: [...] } }
    if (body?.message?.type === "tool-calls" && body.message.toolCallList?.length > 0) {
      const toolCall = body.message.toolCallList[0];
      const args = toolCall.function.arguments;

      await generateInterview({
        type: args.type,
        role: args.role,
        level: args.level,
        techstack: args.techstack,
        amount: Number(args.amount),
        userid: args.userid,
      });

      // Vapi expects this response shape for tool call results
      return Response.json(
        {
          results: [
            {
              toolCallId: toolCall.id,
              result:
                "Interview generated successfully! Your personalized interview is ready. You can now go to the dashboard to take it.",
            },
          ],
        },
        { status: 200 }
      );
    }

    // --- Handle direct POST format (used by old workflow or testing) ---
    const { type, role, level, techstack, amount, userid } =
      body as DirectGenerateBody;

    await generateInterview({ type, role, level, techstack, amount, userid });

    return Response.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error generating interview:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function GET() {
  return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
}
