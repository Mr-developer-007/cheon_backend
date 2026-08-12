import express from "express"
import { createVideo, deleteVideo, getVideo, updateStatus } from "../controller/videoController"
import { multerupload } from "../helper/MulterStore"
const routes = express.Router()

routes.post("/create",multerupload.single("video"),createVideo)
routes.get("/get",getVideo)
routes.patch("/status/:id",updateStatus)
routes.delete("/delete/:id",deleteVideo)


export default routes