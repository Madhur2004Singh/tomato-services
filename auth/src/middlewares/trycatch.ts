import { Request,Response,NextFunction, RequestHandler } from "express";
// This middleware puts a wrapper on the original request handeler so that it can manage errors.
// It also eliminates the need of wring try-catch everytime inside the logic.

const TryCatch=(handler:RequestHandler):RequestHandler=>{// takes a route handler and returns a wrapped route handler.
    return async (req:Request,res:Response,next:NextFunction)=>{// this whole function is a request handler.
        try {
            await handler(req,res,next);
        } catch (err:any) {
            res.status(500).json({
                message:err.message,
            });
        }
    };

};

export default TryCatch;