import prisma from '../../utils/prisma';

export const createTerms = async (organizationId: string, data: { content: string; version: string }) => {
    return prisma.termsAndConditions.create({
        data: {
            organizationId,
            content: data.content,
            version: data.version,
        }
    });
};

export const getLatestTerms = async (organizationId: string) => {
    return prisma.termsAndConditions.findFirst({
        where: { organizationId },
        orderBy: { createdAt: 'desc' }
    });
};

export const getTermsHistory = async (organizationId: string) => {
    return prisma.termsAndConditions.findMany({
        where: { organizationId },
        orderBy: { createdAt: 'desc' }
    });
};

export const getAcceptanceStatus = async (organizationId: string, employeeId: string) => {
    const latestTerms = await getLatestTerms(organizationId);

    if (!latestTerms) {
        return { mustAccept: false, terms: null };
    }

    const acceptance = await prisma.employeeTermsAcceptance.findUnique({
        where: {
            employeeId_termsId: {
                employeeId,
                termsId: latestTerms.id
            }
        }
    });

    return {
        mustAccept: !acceptance,
        terms: !acceptance ? latestTerms : null
    };
};

export const acceptTerms = async (employeeId: string, termsId: string) => {
    return prisma.employeeTermsAcceptance.create({
        data: {
            employeeId,
            termsId,
            acceptedAt: new Date()
        }
    });
};
