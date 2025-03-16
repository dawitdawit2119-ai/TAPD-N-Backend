import "module-alias/register"; // Load actual paths for tsconfig's paths from `_moduleAliases` in package.json.
import express from "express";
import { Config } from "./config";
import Loader from "./loaders";

const startServer = async () => {
  const app = express();

  const PORT = Config.APP_PORT;

  await Loader(app);

  app.listen(PORT, () => {
    console.log(`Listening on PORT: ${PORT}`);
  });
};

void startServer();
