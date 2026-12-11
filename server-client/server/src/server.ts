import { buildApp } from "./app.js";

const port = process.env.PORT;

// Throw an error if the PORT environment variable is not defined
if (!port) {
  throw new Error("Informe uma porta para o backend.");
}

// Asynchronous function responsible for starting the Fastify server
const start = async () => {
  try {
    const app = await buildApp();

    // Start listening for incoming requests
    await app.listen({
      port: Number(port),
      host: "0.0.0.0",
    });

    console.log(`Server is running on port ${port}`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();