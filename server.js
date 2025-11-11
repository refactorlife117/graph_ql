import express from "express";
import http from "http";
import mongoose from "mongoose";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from '@as-integrations/express5';
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
dotenv.config()
import { typeDefs, resolvers } from "./schema.js";   

const app = express();
// app.use(express.json())

const httpServer = http.createServer(app);
  await mongoose
  .connect(process.env.MONGO_CONNECTION_STRING)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error(err));

 const server = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

await server.start();

 app.use(
  "/graphql",
  cors(),
  express.json(),
  expressMiddleware(server)
);

 await new Promise((resolve) => httpServer.listen({ port: 4000 }, resolve));

console.log(`🚀 GraphQL Server ready at http://localhost:4000/graphql`);
