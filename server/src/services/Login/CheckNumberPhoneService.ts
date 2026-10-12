import { prisma } from "../../prisma/index.js";

interface CheckNumberPhoneProps {
  phone: string;
}

export class CheckNumberPhoneService {
    async execute({ phone } : CheckNumberPhoneProps ){
        const check = await prisma.user.findUnique({
            where: { phone },
            select: {
                name: true,
                status: true,
            },
        });

        if(!check){
            throw new Error("Telefone não encontrado.");
        }

        if (!check.status) {
            throw new Error("Este cadastro está inativo. Contate o administrador.");
        }

        return check;
    }
}