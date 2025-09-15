import { z } from "zod";
import { tool } from "ai";
import { simpleGit } from "simple-git";
import fs from "fs/promises";

const fileChange = z.object({
  rootDir: z.string().min(1).describe("The root directory"),
});

type FileChange = z.infer<typeof fileChange>;

const excludeFiles = ["dist", "bun.lock"];

async function getFileChangesInDirectory({ rootDir }: FileChange) {
  const git = simpleGit(rootDir);
  const summary = await git.diffSummary();
  const diffs: { file: string; diff: string }[] = [];

  for (const file of summary.files) {
    if (excludeFiles.includes(file.file)) continue;
    const diff = await git.diff(["--", file.file]);
    diffs.push({ file: file.file, diff });
  }

  return diffs;
}

export const getFileChangesInDirectoryTool = tool({
  description: "Gets the code changes made in given directory",
  inputSchema: fileChange,
  execute: getFileChangesInDirectory,
});

const commitMessage = z.object({
  title: z.string().min(1).describe("The title of the commit message"),
  description: z
    .string()
    .min(1)
    .describe("The description of the commit message"),
});

type CommitMessage = z.infer<typeof commitMessage>;

async function generateCommitMessage({ title, description }: CommitMessage) {
  return `${title}\n\n${description}`;
}

export const generateCommitMessageTool = tool({
  description: "Generates a commit message",
  inputSchema: commitMessage,
  execute: generateCommitMessage,
});

const markdownFile = z.object({
  filePath: z.string().min(1).describe("The path to the markdown file"),
  content: z.string().min(1).describe("The content of the markdown file"),
});

type MarkdownFile = z.infer<typeof markdownFile>;

async function createMarkdownFile({ filePath, content }: MarkdownFile) {
  await fs.writeFile(filePath, content);
  return `File created at ${filePath}`;
}

export const createMarkdownFileTool = tool({
  description: "Creates a markdown file",
  inputSchema: markdownFile,
  execute: createMarkdownFile,
});