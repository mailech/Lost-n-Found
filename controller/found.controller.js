const found = require('../models/found.models');

const displayAllFoundItems = async(req,res)=>{
    try {
        const foundItems = await found.find().sort({ dateLost: -1 });
        res.render('found-items', { foundItems });
    } catch (error) {
        console.error('Error fetching found items:', error);
        res.render('found-items', { foundItems: [] });
    }
}

const saveFoundItem = async(req,res)=>{
    try {
        // Debug: Log what we're receiving
        console.log('Request body:', req.body);
        console.log('Request file:', req.file);
        
        // Check if image was uploaded
        if (!req.file) {
            return res.status(400).send('Image is required. Please upload an image.');
        }
        
        // Create the item data with proper image path
        const itemData = {
            title: req.body.title,
            description: req.body.description,
            location: req.body.location,
            dateLost: req.body.dateLost || new Date(),
            image: req.file.filename // Save just the filename, not the full path
        };
        
        console.log('Found item data being saved:', itemData);
        
        await found.create(itemData);
        console.log('Found item saved successfully');
        res.redirect('/found-items');
    } catch (error) {
        console.error('Error saving found item:', error);
        res.status(500).send('Error saving found item: ' + error.message);
    }
}

module.exports = {
    displayAllFoundItems,
    saveFoundItem
}
