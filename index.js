const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
dotenv.config();
const PORT = process.env.PORT || 5001;
const uri = process.env.MONGO_URI;

app.use(cors());
app.use(express.json());

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // await client.connect();

    const db = client.db("wanderlust");
    const destinationCollection = db.collection("destinations");

    const verifyToken = (req, res, next) => {
      const authHeader = req.headers.authorization;
      console.log(authHeader);

      if (!authHeader) {
        return res.status(401).json({
          status: "error",
          message: "No authorization header found"
        });
      }
      
      const token = authHeader.split(" ")[1];
      console.log(token);

      if (!token) {
        return res.status(401).json({
          status: "error",
          message: "Authorization token not found!"
        });
      } else if(token !== "logged_in"){
        return res.status(401).json({
          status: "error",
          message: "Authorization token not valid!"
        });
      }
      next();
    }

    app.get('/destination', verifyToken, async (req, res) => {
      const destinations = await destinationCollection.find().toArray();

      res.status(201).json({
        status: "success",
        data: destinations
      });

    })

    app.post('/destination', async (req, res) => {

      const newDestinationData = req.body;
      console.log('New Destination Data: ', newDestinationData);

      const result = await destinationCollection.insertOne(newDestinationData);
      res.json(result);

    })

    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);




app.get("/", (req, res) => {
  res.send("Server is running fine!");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});