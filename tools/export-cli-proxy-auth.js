#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

const args = new Map();
for (let i = 2; i < process.argv.length; i += 1) {
  const arg = process.argv[i];
  if (!arg.startsWith("--")) continue;
  const key = arg.slice(2);
  const value = process.argv[i + 1];
  if (value && !value.startsWith("--")) {
    args.set(key, value);
    i += 1;
  } else {
    args.set(key, true);
  }
}

const homeDir = os.homedir();
const dataDir = args.get("data-dir") ?? path.join(homeDir, ".antigravity_tools");
const outDir = args.get("out-dir") ?? path.join(homeDir, ".cli-proxy-api");
const dryRun = args.get("dry-run") === true;

const indexPath = path.join(dataDir, "accounts.json");
const accountsDir = path.join(dataDir, "accounts");

const sanitizeEmail = (email) => email.replace(/[^\w@.-]+/g, "_");

const buildAuthRecord = (account) => {
  const token = account.token ?? {};
  const expiresIn = Number(token.expires_in ?? 0);
  const expiryTimestamp = Number(token.expiry_timestamp ?? 0);
  const fallbackTimestampMs = Date.now();
  const timestampSeconds = expiryTimestamp && expiresIn
    ? expiryTimestamp - expiresIn
    : Math.floor(fallbackTimestampMs / 1000);
  const timestampMs = timestampSeconds * 1000;
  const expiredIso = expiryTimestamp
    ? new Date(expiryTimestamp * 1000).toISOString()
    : new Date(timestampMs + expiresIn * 1000).toISOString();

  const record = {
    type: "antigravity",
    access_token: token.access_token ?? "",
    refresh_token: token.refresh_token ?? "",
    expires_in: expiresIn,
    timestamp: timestampMs,
    expired: expiredIso,
    email: account.email ?? token.email ?? undefined,
    project_id: token.project_id ?? undefined,
  };

  if (!record.email) delete record.email;
  if (!record.project_id) delete record.project_id;
  return record;
};

const readJson = async (filePath) => {
  const content = await fs.readFile(filePath, "utf8");
  return JSON.parse(content);
};

const main = async () => {
  const index = await readJson(indexPath);
  const summaries = Array.isArray(index.accounts) ? index.accounts : [];
  if (summaries.length === 0) {
    console.log("No accounts found in accounts.json.");
    return;
  }

  const outputs = [];
  for (const summary of summaries) {
    const accountId = summary.id;
    if (!accountId) continue;

    const accountPath = path.join(accountsDir, `${accountId}.json`);
    let account;
    try {
      account = await readJson(accountPath);
    } catch (error) {
      console.warn(`Skip missing or unreadable account file: ${accountPath}`);
      continue;
    }

    const record = buildAuthRecord(account);
    const email = record.email;
    const fileName = email
      ? `antigravity-${sanitizeEmail(email)}.json`
      : "antigravity.json";
    const outPath = path.join(outDir, fileName);

    if (!dryRun) {
      await fs.mkdir(outDir, { recursive: true });
      await fs.writeFile(outPath, JSON.stringify(record, null, 2));
    }

    outputs.push(outPath);
  }

  if (outputs.length === 0) {
    console.log("No accounts exported.");
    return;
  }

  if (dryRun) {
    console.log("Dry run complete. Files would be written to:");
  } else {
    console.log("Export complete. Files written to:");
  }
  for (const filePath of outputs) {
    console.log(`- ${filePath}`);
  }
};

main().catch((error) => {
  console.error(`Export failed: ${error.message}`);
  process.exitCode = 1;
});
