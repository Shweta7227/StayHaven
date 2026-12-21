const express= require("express");
const app= express();
const mongoose = require("mongoose");
const Listing = require ("./models/listing.js");
const path = require("path"); //Helps work with file paths
const methodOverride =require("method-override"); //Allows PUT and DELETE through HTML forms
const ejsMate=require("ejs-mate"); //enable ejs layouts (loads the EJS-Mate package into your JavaScript file.)
const Review= require("./models/review.js");
const ExpressError =require("./utils/ExpressError.js");

//Middleware :Built-in middleware
// set: for configuration
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
// use: for register functions
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
// Registers EJS-Mate as the engine Express should use for .ejs files. Actual syntax : app.engine(fileExtension, renderingFunction);
// engine: to register a template engine
app.engine("ejs",ejsMate);

app.use(express.static(path.join(__dirname,"/public"))) 
// Databse connectivity
const MONGO_URL ="mongodb://127.0.0.1:27017/Stay";
main()
.then((res)=>{
    console.log("Database connected Successfully:)");
})
.catch(err=>{
    console.log(err);
})
async function main(){
    await mongoose.connect(MONGO_URL);
}

//ROUTES:)
//first middleware : Application level middleware (middleware registered at the application level using app.use() or methods like app.get(). It can run across many routes or be restricted to a particular path.)
// app.use((req, res, next)=>{
//     console.log("this is my first middleware!!");
//     console.log("time: ",Date.now().toString());
//     console.log("request methods are", req.method);
//     console.log("request body is are", req.body);
//     console.log("request path ", req.path);

//     next();
// });
//Basic route
app.get("/",(req,res)=>{
    res.send("You are on the Root");
});

// app.get("/testListing", async(req,res)=>{
//     try{
//         let samplelisting=new Listing({
//         title:"My Villa",
//         description:"By the beach",
//         price:"10000",
//         location:"Las Vegus",
//         country:"USA",
//         });
//         await samplelisting.save();
//         console.log("Sample was saved");
//         res.send("successful testing");

//     }catch(err){
//         console.log(err);
//     }
     
// });

//index route:

//all listing route

app.get("/listings",async (req,res)=>{
   let listings =await Listing.find({});
    res.render("listings/index.ejs",{listings});

});

//Create new listing route
app.post("/listings",async(req,res)=>{
    const newListing = new Listing(req.body.listings);
    // console.log("New Listing is : ",newListing);
    await newListing.save();
    res.redirect("/listings");

})

//new route 
app.get("/listings/new",(req,res)=>{

    res.render("listings/new.ejs");
});

//Edit Route
app.get("/listings/:id/edit",async (req,res)=>{
    let {id}=req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs",{listing});
});

//Update route
app.put("/listings/:id", async (req,res)=>{
    let {id}=req.params;
    //deconstruct req.body
    await Listing.findByIdAndUpdate(id,{...req.body.listings},{runValidators:true, new:true});
    res.redirect(`/listings/${id}`);
});

//show route
app.get("/listings/:id",async(req,res)=>{
    let {id}=req.params;
    const listing=await Listing.findById(id);
    res.render("listings/show.ejs",{listing});
});

//delete route
app.delete("/listings/:id",async(req,res)=>{
    //destructuring id from req.params
    let {id}=req.params;
    const dlt =await Listing.findByIdAndDelete(id);
    console.log(dlt);
    res.redirect("/listings");
});

//Review Route
app.post("/listings/:id/review",async(req,res)=>{
 const listing = await Listing.findById(req.params.id);
//  console.log("Our listing is : ",listing);
 console.dir(req.body,{depth:null});
 const newReview= new Review(req.body.review);
 console.log("Review is : ",newReview);
 listing.review.push(newReview);
 await newReview.save();
 await listing.save();
 console.log("Review saved");
 res.redirect(`/listings/${listing._id}`);
});
//error handling: handle by express by default error handler will show the error stack 
// app.use("/wrong",(req,res)=>{
//     abc = abc
// });
// //Throw a error :
// app.use("/random",(req,res,next)=>{
//     let {token} = req.query;
//     if(token== "yes"){
//         res.send("got access");
//         next();
//     }else{
//         throw new Error("Access denied");
//     }
// });
// // error handling
// app.use((err,req,res,next)=>{
//    console.log("-------------Error----------");
//    console.log("Error message: ", err.message);
// //    next();
//    res.status(500).send("Access denied!");

// //    next(err);

// });
// app.use((req,res)=>{
//     res.send("get out of stuck situation:)");
// })
app.use((req,res,next)=>{
    next(new ExpressError(401, "Page not found"));
});

app.use((err, req, res, next)=>{
    let { statusCode = 500, message = "Something went wrong" }=err;
    res.status(statusCode).send(message);
    // console.log(err.message);
})

let port = 8080;
app.listen(port, ()=>{
    console.log(`Server is listening to ${port}`); 
});