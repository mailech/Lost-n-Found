const mongoose = require('mongoose')

const lostItemSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    dateLost: { type: Date, default: Date.now },
    image: { 
        type: String, 
        required: false // Optional field
    }
});

const LostItem = mongoose.model('LostItem', lostItemSchema);

module.exports = LostItem;
