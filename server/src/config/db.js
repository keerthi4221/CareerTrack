import mongoose from "mongoose";
import dns from "node:dns";
import { isIP } from "node:net";

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }

  const dnsServers = process.env.MONGODB_DNS_SERVERS;

  if (dnsServers) {
    const servers = dnsServers.split(",").map(s => s.trim());

    if (servers.some(server => !isIP(server))) {
      throw new Error("Invalid DNS server configuration");
    }

    dns.setServers(servers);
    console.log("Custom DNS servers configured");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected successfully");
};

export default connectDB;
