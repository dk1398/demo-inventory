'use server';

import prisma from "@/lib/prisma";

export const getCategoryById = async (id: string) => {
    const category = await prisma.categoryProduct.findUnique({
        where: { id },
    });
    return category;
}