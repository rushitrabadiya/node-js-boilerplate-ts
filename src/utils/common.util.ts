import crypto from 'crypto';

export const capitalizeFirstLetter = (str: string): string => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
};

export const generateRandomString = (length: number): string => {
    return crypto.randomBytes(Math.ceil(length / 2)).toString('hex').slice(0, length);
};

export const sleep = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

export const pick = <T extends Record<string, any>, K extends keyof T>(
    obj: T,
    keys: K[]
): Pick<T, K> => {
    if (!obj) return {} as Pick<T, K>;
    return keys.reduce((acc, key) => {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            acc[key] = obj[key];
        }
        return acc;
    }, {} as Pick<T, K>);
};

export const omit = <T extends Record<string, unknown>, K extends keyof T>(
    obj: T,
    keys: K[]
): Omit<T, K> => {
    if (!obj) return {} as Omit<T, K>;
    const allKeys = Object.keys(obj) as Array<keyof T>;
    return allKeys.reduce((acc, key) => {
        if (!keys.includes(key as any)) {
            acc[key as keyof Omit<T, K>] = obj[key] as any;
        }
        return acc;
    }, {} as Omit<T, K>);
};

export const flattenNestedStructure = <T extends Record<string, unknown>>(
    data: T[],
    childrenKey: keyof T = 'children' as keyof T
): unknown[] => {
    return data.reduce((acc: unknown[], item) => {
        const { [childrenKey]: children, ...rest } = item;
        acc.push(rest);
        if (children && Array.isArray(children) && children.length) {
            acc.push(...flattenNestedStructure(children as any, childrenKey));
        }
        return acc;
    }, []);
};

export const buildNestedStructure = <T extends Record<string, unknown>>(
    data: T[],
    idKey: keyof T = 'id' as keyof T,
    parentKey: keyof T = 'parentId' as keyof T,
    childrenKey: string = 'children'
): unknown[] => {
    const tree: unknown[] = [];
    const map = new Map<string | number, any>();

    // Highly-optimized natively isolated linear loops wrapping Map() cache
    for (const item of data) {
        map.set(item[idKey as string | number] as string | number, { ...item, [childrenKey]: [] });
    }

    for (const item of map.values()) {
        const parentId = item[parentKey as string | number];
        if (parentId && map.has(parentId)) {
            const parent = map.get(parentId);
            parent[childrenKey].push(item);
        } else {
            tree.push(item);
        }
    }

    return tree;
};
