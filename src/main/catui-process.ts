import { join } from "node:path";
import { app, utilityProcess } from "electron";
import { configureCatuiHost } from "../backend/catui-connection";

export function configureCatuiProcess() {
  const root = app.isPackaged ? process.resourcesPath : join(__dirname, "../..");
  configureCatuiHost({
    dataDir: join(app.getPath("userData"), "catui-sessions"),
    spawn() {
      const child = utilityProcess.fork(join(root, "runtime/catui/worker.mjs"), [], {
        serviceName: "Catnip Agent",
        stdio: "ignore",
      });
      return {
        send(message) {
          child.postMessage(message);
        },
        kill() {
          child.kill();
        },
        onMessage(listener) {
          child.on("message", listener);
        },
        onExit(listener) {
          child.once("exit", listener);
        },
      };
    },
  });
}
