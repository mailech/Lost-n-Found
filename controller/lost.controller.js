const lost = require('../models/lost.models');

const displayAllLostItems = async(req,res)=>{
    const lostItems = await lost.find();
    // res.json(lostItems)
    res.render('lost',{lostItems});
}

const savedata = async(req,res)=>{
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
        
        console.log('Item data being saved:', itemData);
        
        await lost.create(itemData);
        console.log('Lost item saved successfully');
        res.redirect('/lost-items');
    } catch (error) {
        console.error('Error saving lost item:', error);
        res.status(500).send('Error saving item: ' + error.message);
    }
}

module.exports = {
    displayAllLostItems,
    savedata
}