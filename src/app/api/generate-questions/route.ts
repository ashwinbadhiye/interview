import { NextRequest, NextResponse } from "next/server";
import { extractProfileFromResume, extractJobDescription } from "@/lib/extractProfile";
import { generateQuestionSet } from "@/lib/generateQuestions";
import { extractTextFromPdf } from "@/lib/parseResume";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const resumeFile = formData.get("resume");
    const resumeText = formData.get("resumeText");
    const jdText = formData.get("jdText");

    let resumeContent: string;
    if (resumeFile instanceof File) {
      if (resumeFile.type === "application/pdf") {
        const buffer = Buffer.from(await resumeFile.arrayBuffer());
        resumeContent = await extractTextFromPdf(buffer);
      } else {
        resumeContent = await resumeFile.text();
      }
    } else if (typeof resumeText === "string" && resumeText.trim()) {
      resumeContent = resumeText;
    } else {
      return NextResponse.json({ error: "Resume file or text is required" }, { status: 400 });
    }

    const profile = await extractProfileFromResume(resumeContent);

    const jd =
      typeof jdText === "string" && jdText.trim()
        ? await extractJobDescription(jdText)
        : undefined;

    const questionSet = await generateQuestionSet(profile, jd);

    return NextResponse.json(questionSet);
  } catch (err) {
    console.error("generate-questions failed:", err);
    return NextResponse.json({ error: "Failed to generate questions" }, { status: 500 });
  }
}
