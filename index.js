const express = require('express');
const app = express();
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const port = process.env.PORT || 4000;

// middleware

app.use(cors());
app.use(express.json());



const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.xek05.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    const userCollections = client.db('tourismDb').collection('users');
    const turismCollections = client.db('tourismDb').collection('tourism');
    const reviewsCollections = client.db('tourismDb').collection('reviews');
    const cartsCollections = client.db('tourismDb').collection('carts');
    const tourGuidesCollections = client.db('tourismDb').collection('tour-guides');

    // Fetch assigned tours
app.get('/api/tours/assigned', async (req, res) => {
  try {
    const tours = await tourismCollection.find({}).toArray();
    res.status(200).json(tours);
  } catch (error) {
    console.error('Error fetching assigned tours:', error);
    res.status(500).json({ message: 'Failed to fetch tours' });
  }
});

// Update tour status
app.patch('/api/tours/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Accepted', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    const result = await tourismCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Tour not found' });
    }

    res.status(200).json({ message: 'Tour status updated successfully' });
  } catch (error) {
    console.error('Error updating tour status:', error);
    res.status(500).json({ message: 'Failed to update tour status' });
  }
});
  

    //  jwt token api
    app.post('/jwt', async(req, res) => {
      const user = req.body;
      const token= jwt.sign(user, process.env.ASSESS_TOKEN_SECRET, {
        expiresIn: '1h',
        algorithm: 'HS256'
      })
      res.send({token});
    })
    // tour-guide api get
    app.get('/tour-guides', async(req, res) => {
        const tourGuidesData = await tourGuidesCollections.find().toArray();
        res.send(tourGuidesData);
    })
    app.get('/tour-guides/:id', async (req, res) => {
      const id = req.params.id;
      const guide = await tourGuidesCollection.findOne({ _id: new ObjectId(id) });
      res.send(guide);
    });

    // Fetch 6 random tour guides
app.get('/tour-guides/random', async (req, res) => {
  try {
      const tourGuidesData = await tourGuidesCollections.aggregate([{ $sample: { size: 6 } }]).toArray(); // Random 6 guides
      res.send(tourGuidesData);
  } catch (error) {
      console.error('Error fetching tour guides:', error);
      res.status(500).send({ message: 'Failed to fetch tour guides' });
  }
});

// Fetch reviews for a specific tour guide
app.get('/reviews/tour-guide/:guideId', async (req, res) => {
  try {
      const guideId = req.params.guideId;
      const reviews = await reviewsCollections.find({ tourGuideId: guideId }).toArray(); // Assuming `tourGuideId` in reviews
      res.send(reviews);
  } catch (error) {
      console.error('Error fetching reviews for tour guide:', error);
      res.status(500).send({ message: 'Failed to fetch reviews' });
  }
});

    



    app.get('/tourism', async(req, res) => {
        const tourismData = await turismCollections.find().toArray();
        res.send(tourismData);
    })
    app.get('/reviews', async(req, res) => {
      const reviewsData = await reviewsCollections.find().toArray();
        res.send(reviewsData);
    })
    // middleware
    const verifyToken = (req, res, next) => {
      console.log("verfy token", req.headers.authorization);
      if(!req.headers. authorization){
        return res.status(401).send({message: "forbidden assecces"});
      }
      const token = req.headers.authorization.split(' ')[1];
      jwt.verify(token, process.env.ASSESS_TOKEN_SECRET, (err, decoded) => {
        if(err) return res.status(403).send({message: "unauthorized access"});
        req.user = decoded;
        next();
      }) 
        
    }
    // users collection
    // post api
    app.post('/users', async(req, res) => {
      const newUser = req.body;
      const qurey = {email: newUser.email}
      const existingUser = await userCollections.findOne(qurey);
      if(existingUser){
        return res.status(400).send({message: "User already exists"});
      }
        const result = await userCollections.insertOne(newUser);
        res.send(result);
    })
    app.get('/users', verifyToken, async(req, res) => {
      
      const usersData = await userCollections.find().toArray();
        res.send(usersData);
    })
    app.get('/users/admin/:email', async(req, res) => {
      const email = req.params.email;
      
      const query = {email: email}
      const user = await userCollections.findOne(query);
      let admin = false;
      if(user){
        admin = user?.role === 'admin';
      }
      res.send({admin});

    })

    app.delete('/users/:id', verifyToken, async(req, res) => {
      const id = req.params.id;
      const query = {_id: new ObjectId(id)}
      const result = await userCollections.deleteOne(query);
      res.send(result);
    })
    app.patch('/users/admin/:id', async(req, res) => {
      const id = req.params.id;
      const query = {_id: new ObjectId(id)};
      const updateDoc = {

        $set: {
          role: 'admin',
        }
      }
      const result = await userCollections.updateOne(query, updateDoc);
      res.send(result);
    })
    
    // carts collection
    app.post('/carts', async(req, res) => {
        const newCart = req.body;
        const result = await cartsCollections.insertOne(newCart);
        res.send(result);
    })
    app.get('/carts', async (req, res) => {
      try {
          const email = req.query.email;
          const query = { email: email };
          const cartsData = await cartsCollections.find(query).toArray();
          res.send(cartsData);
      } catch (error) {
          console.error("Error fetching carts:", error);
          res.status(500).send({ error: "Failed to fetch carts" });
      }
  });

  app.delete('/carts/:id', async(req, res) => {
    const id = req.params.id;
    const query = {_id: new ObjectId(id)}
    const result = await cartsCollections.deleteOne(query);
    res.send(result);
  })
  

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    // console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('coming soon travelling');
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
})