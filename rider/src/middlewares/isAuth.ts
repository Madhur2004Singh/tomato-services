// This is the authentication middleware for secured routes.

import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

export interface IUser {
    _id:string;
    name: string;
    email: string;
    image: string;
    role: string;
    restaurantId:string;
}

export interface AuthenticatedRequest extends Request {
    user?: IUser | null;// By default the request does not contain user field
    // By doing this we extend the type to tell typescript-"This request can also contain a user property."
    // basically we are modyfying the Request type.
}

export const isAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                message: "Please login- No auth header!"
            });
            return;
        }
        const token = authHeader.split(" ")[1];

        if (!token) {
            res.status(401).json({
                message: "Please login- Token missing!"// unauthorized access
            });
            return;
        }

        const decodedValue = jwt.verify(token, process.env.JWT_SEC as string) as JwtPayload;
        if (!decodedValue || !decodedValue.user) {
            res.status(401).json({
                message: "Invalid Token."// unauthorized access
            });
            return;
        }

        req.user = decodedValue.user;
        next();

    } catch (error) {
        res.status(500).json({
            message: "Please login-JWT error!"
        });
    }

};

export const isSeller=async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>=>{
    const user=req.user;

    if(!user || user.role!=="seller"){
        res.status(401).json({
            message:"You are not authorized!"
        });
        return;
    }
    next();
} 


/*
In microservices ther is a priciple:
-> Every microservices should be independently secure.
-> This middleware is NOT doing full authentication like login/signup.


-> Now imagine this route:

POST /api/restaurants/create

Only restaurant sellers should access it.

So Restaurant Service must verify:

Is token valid?
Who is the user?
What is the role?

Otherwise anyone could call the service directly.
*/