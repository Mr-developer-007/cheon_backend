import express from "express";
import { addProductToCollection, createCollection, deleteCollection, getAllCollections, getSingleCollection, removeProductFromCollection } from "../controller/CollectionControler";
import { multerupload } from "../helper/MulterStore";

const routes = express.Router()


routes.post("/create",multerupload.single("image"),createCollection)
routes.get("/get",getAllCollections)
routes.get("/getsingle/:id",getSingleCollection)
routes.delete("/delete/:id",deleteCollection)
routes.put("/addproduct/:id",addProductToCollection)
routes.put("/removeproduct/:id",removeProductFromCollection)

export default routes