'use server';

import prisma from "@/lib/prisma";

export const getAllCategories = async () =>{
    const categories = await prisma.categoryProduct.findMany();
    return categories;
};