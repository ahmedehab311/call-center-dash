export const buildLangObject = (en, ar) => {
    if (!en && !ar) return undefined;

    return {
        ...(en && { en }),
        ...(ar && { ar }),
    };
};