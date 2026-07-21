import { type Request, type Response, Router } from "express";    
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { prisma } from "../lib/prisma.js";

const router: Router = Router();

router.post("/register-business", async (req: Request, res: Response) => {
  const { companyName, companyEmail, adminName, adminEmail, password } = req.body;
  if(!companyName || !companyEmail || !adminName || !adminEmail || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email :adminEmail },
  });

  if(existingUser) {
    return res.status(400).json({ message: "User already exists" });
  } 

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("Hashed password:", hashedPassword);
    const newBusiness = await prisma.business.create({ 
        data: {
            name: companyName,
            email: companyEmail,
            users: {
                create: {
                    name: adminName,
                    email: adminEmail,
                    password: hashedPassword.toString(),
                    role: "ADMIN",
                },
            },
        },
        include: {
            users: {
                select :{
                id: true,
                name: true,
                email: true,
                role: true, 
            }
        },
        },
    });

    res.status(201).json({
        status: 'success',
        message: 'Business and Admin account registered successfully',
        data: newBusiness,
      });
    
    }catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
})


router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if(!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if(!user) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if(!isPasswordValid) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign(
    { id: user.id, businessId: user.businessId, role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: '1h' }
  );

  res.status(200).json({
    status: 'success',
    message: 'Login successful',
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      businessId: user.businessId,
    },
  });
});

export default router;
