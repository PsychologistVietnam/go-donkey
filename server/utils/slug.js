export function createSlug(title) {
    return title
        .toLowerCase()
        .trim()
     
        .normalize('NFD') // Normalize the string to decompose accented characters
        .replace(/[\u0300-\u036f]/g, '') // Remove diacritical marks
        .replace(/đ/g, "d") 
        .replace(/[^a-z0-9]+/g, '-') 
        .replace(/^-+|-+$/g, ''); // Remove leading and trailing hyphens
}