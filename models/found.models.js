const mongoose = require('mongoose')

const foundItemSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    dateLost: { type: Date, default: Date.now },
    image: { 
        type: String, 
        required: false // Optional field
    }
});

const FoundItem = mongoose.model('foundItem', foundItemSchema);

module.exports = FoundItem;