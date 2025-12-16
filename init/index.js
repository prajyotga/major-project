const mongoose = require("mongoose");
const Listing= require("../models/listing.js");
const initData =require("./data.js")

const MONGODB_URL = "mongodb://127.0.0.1:27017/Wanderlust";
main()
    .then(() => {
        console.log("database connected")
    })
    .catch((err) => {
        console.log(err)
    }
    )
async function main() {
    await mongoose.connect(MONGODB_URL);
}

const initDB = async()=>{
    await Listing.deleteMany({});
     initData.data = initData.data.map((obj)=>({
...obj,owner:'6938f188a4fb74be8ecacdd5'
    }))
    await Listing.insertMany(initData.data);
    console.log("data was inserted succesfully");
}

initDB();
