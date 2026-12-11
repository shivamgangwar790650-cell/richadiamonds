require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");

const sampleProducts = [
    {
        name: "The Imperial Solitaire Ring",
        category: "Diamond Rings",
        price: 48999,
        wholesalePrice: 41000,
        minWholesaleQty: 5,
        metal: "18K Rose Gold",
        diamondCarat: "0.75 ct VVS1-E",
        stock: 12,
        tag: "BESTSELLER",
        image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800",
        description: "IGI-certified round brilliant solitaire diamond set in hallmarked 18K rose gold."
    },
    {
        name: "Celestial Halo Diamond Pendant",
        category: "Necklaces",
        price: 34500,
        wholesalePrice: 28500,
        minWholesaleQty: 5,
        metal: "18K Rose Gold",
        diamondCarat: "0.45 ct VVS2-F",
        stock: 15,
        tag: "NEW ARRIVAL",
        image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800",
        description: "Delicate halo diamond necklace designed for effortless everyday elegance."
    },
    {
        name: "Aurelia Diamond Drop Earrings",
        category: "Earrings",
        price: 29999,
        wholesalePrice: 24500,
        minWholesaleQty: 6,
        metal: "18K Rose Gold",
        diamondCarat: "0.60 ct VVS-EF",
        stock: 9,
        tag: "EXCLUSIVE",
        image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800",
        description: "Hand-set micro-pave diamond drops crafted for evening occasions."
    },
    {
        name: "Etoile Diamond Tennis Bracelet",
        category: "Bracelets",
        price: 68999,
        wholesalePrice: 57500,
        minWholesaleQty: 3,
        metal: "18K Rose Gold",
        diamondCarat: "1.50 ct VVS-E",
        stock: 6,
        tag: "POPULAR",
        image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800",
        description: "Continuous line of matched brilliant-cut diamonds in a secure box clasp."
    }
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    console.log("Seeded 4 fresh luxury diamond products.");
    await mongoose.disconnect();
}
seed();
