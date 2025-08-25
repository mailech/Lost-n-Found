const express = require('express')
const app = express()
app.use(express.static('public'));  
app.use('/uploads', express.static('uploads')); // Add this line to serve uploaded images
const lost = require('./models/lost.models')
const found = require('./models/found.models')
const mongoose = require('mongoose')
const userController = require('./controller/lost.controller')
const foundController = require('./controller/found.controller')
const multer = require('multer');
const path = require('path');

const Storage = multer.diskStorage({
    destination:'uploads',
    filename:(req,file,cb)=>{
        cb(null,file.originalname);
    }
})
const upload = multer({storage:Storage})

app.set('view engine', 'ejs')
app.use(express.urlencoded({extended:false}))

mongoose.connect('mongodb://127.0.0.1:27017/LNF', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(()=>{
    console.log("Database connected Successfully...");
    
}).catch(err=>{
    console.log(err);
})

// ========== ROUTES ==========

// Home page - fetch both lost and found items
app.get('/', async (req, res) => {
  try{
    console.log('Home route accessed');
    const allLostItems = await lost.find().sort({ dateLost: -1 }).limit(10);
    const allFoundItems = await found.find().sort({ dateLost: -1 }).limit(10);
    
    // Enhanced filtering to remove items without images
    const lostItems = allLostItems.filter(item => {
      const hasImage = item.image && 
                      item.image.trim() !== '' && 
                      item.image !== null && 
                      item.image !== undefined &&
                      item.image !== 'null' &&
                      item.image !== 'undefined';
      if (!hasImage) {
        console.log(`Filtering out lost item without image: ${item.title} (image: "${item.image}")`);
      }
      return hasImage;
    });
    
    const foundItems = allFoundItems.filter(item => {
      const hasImage = item.image && 
                      item.image.trim() !== '' && 
                      item.image !== null && 
                      item.image !== undefined &&
                      item.image !== 'null' &&
                      item.image !== 'undefined';
      if (!hasImage) {
        console.log(`Filtering out found item without image: ${item.title} (image: "${item.image}")`);
      }
      return hasImage;
    });
    
    console.log(`Found ${lostItems.length} lost items with images and ${foundItems.length} found items with images`);
    console.log('Lost items with images:', lostItems.map(item => ({ title: item.title, image: item.image })));
    console.log('Found items with images:', foundItems.map(item => ({ title: item.title, image: item.image })));
    
    res.render('home', { lostItems, foundItems });
  } catch(err){
    console.log('Error in home route:', err);
    res.render('home', { lostItems: [], foundItems: [] });
  }
});

// Lost items page
app.get('/lost-items', async (req,res)=>{
    try {
        console.log('Lost items route accessed');
        const allLostItems = await lost.find().sort({ dateLost: -1 });
        const lostItems = allLostItems.filter(item => {
          const hasImage = item.image && 
                          item.image.trim() !== '' && 
                          item.image !== null && 
                          item.image !== undefined &&
                          item.image !== 'null' &&
                          item.image !== 'undefined';
          if (!hasImage) {
            console.log(`Filtering out lost item without image: ${item.title} (image: "${item.image}")`);
          }
          return hasImage;
        });
        console.log(`Found ${lostItems.length} lost items with images`);
        res.render('lost', { lostItems });
    } catch (error) {
        console.error('Error fetching lost items:', error);
        res.render('lost', { lostItems: [] });
    }
})

// Report lost item form
app.get('/lost',(req,res)=>{
    console.log('Report lost form route accessed');
    res.render('reportlost')
})

// Report found item form
app.get('/found',(req,res)=>{
    console.log('Report found form route accessed');
    res.render('reportfound')
})

// Found items page
app.get('/found-items', async (req,res)=>{
    try {
        console.log('Found items route accessed');
        const allFoundItems = await found.find().sort({ dateLost: -1 });
        const foundItems = allFoundItems.filter(item => {
          const hasImage = item.image && 
                          item.image.trim() !== '' && 
                          item.image !== null && 
                          item.image !== undefined &&
                          item.image !== 'null' &&
                          item.image !== 'undefined';
          if (!hasImage) {
            console.log(`Filtering out found item without image: ${item.title} (image: "${item.image}")`);
          }
          return hasImage;
        });
        console.log(`Found ${foundItems.length} found items with images`);
        res.render('found-items', { foundItems });
    } catch (error) {
        console.error('Error fetching found items:', error);
        res.render('found-items', { foundItems: [] });
    }
})

// Debug route to see database contents
app.get('/debug', async (req,res)=>{
    try {
        const lostItems = await lost.find();
        const foundItems = await found.find();
        res.json({
            lostItems: lostItems,
            foundItems: foundItems
        });
    } catch (error) {
        res.json({ error: error.message });
    }
})

// Cleanup route to remove items without images
app.get('/cleanup', async (req,res)=>{
    try {
        console.log('Starting database cleanup...');
        
        // Remove lost items without images
        const lostResult = await lost.deleteMany({
            $or: [
                { image: { $exists: false } },
                { image: null },
                { image: '' },
                { image: 'null' },
                { image: 'undefined' }
            ]
        });
        
        // Remove found items without images
        const foundResult = await found.deleteMany({
            $or: [
                { image: { $exists: false } },
                { image: null },
                { image: '' },
                { image: 'null' },
                { image: 'undefined' }
            ]
        });
        
        console.log(`Cleanup completed: Removed ${lostResult.deletedCount} lost items and ${foundResult.deletedCount} found items without images`);
        
        res.json({
            message: 'Cleanup completed successfully',
            removedLostItems: lostResult.deletedCount,
            removedFoundItems: foundResult.deletedCount
        });
    } catch (error) {
        console.error('Error during cleanup:', error);
        res.status(500).json({ error: error.message });
    }
})

// Form submission routes
app.post('/reportlost', upload.single('image'), userController.savedata);
app.post('/reportfound', upload.single('image'), foundController.saveFoundItem);

// 404 handler
app.use((req, res) => {
    console.log(`404 - Route not found: ${req.originalUrl}`);
    res.status(404).send('Page not found');
});

// ========== START SERVER ==========
app.listen(4000, () => {
    console.log(`The site is running on port 4000`);
    console.log('Available routes:');
    console.log('- GET  / (home page)');
    console.log('- GET  /lost-items (view all lost items)');
    console.log('- GET  /found-items (view all found items)');
    console.log('- GET  /lost (report lost item form)');
    console.log('- GET  /found (report found item form)');
    console.log('- POST /reportlost (submit lost item)');
    console.log('- POST /reportfound (submit found item)');
    console.log('- GET  /debug (view database contents)');
})
