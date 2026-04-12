import fs from "node:fs";
import path from "node:path";
import { syncReadmeContents } from "../lib/plans";

const readmePath = path.join(process.cwd(), "README.md");
const currentReadmeContents = fs.readFileSync(readmePath, "utf8");
const nextReadmeContents = syncReadmeContents(currentReadmeContents);

if (nextReadmeContents !== currentReadmeContents) {
  fs.writeFileSync(readmePath, nextReadmeContents);
  console.log("README.md updated from embedded plan data.");
} else {
  console.log("README.md already matches the embedded plan data.");
}
