import { z } from "zod";
export declare const registryConfigItemSchema: z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
    url: z.ZodString;
    params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>]>;
export declare const registryConfigSchema: z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
    url: z.ZodString;
    params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>]>>;
export declare const rawConfigSchema: z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    style: z.ZodString;
    rsc: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
    tsx: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
    tailwind: z.ZodObject<{
        config: z.ZodOptional<z.ZodString>;
        css: z.ZodString;
        baseColor: z.ZodString;
        cssVariables: z.ZodDefault<z.ZodBoolean>;
        prefix: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    }, z.core.$strip>;
    iconLibrary: z.ZodOptional<z.ZodString>;
    menuColor: z.ZodOptional<z.ZodDefault<z.ZodEnum<{
        default: "default";
        inverted: "inverted";
    }>>>;
    menuAccent: z.ZodOptional<z.ZodDefault<z.ZodEnum<{
        bold: "bold";
        subtle: "subtle";
    }>>>;
    aliases: z.ZodObject<{
        components: z.ZodString;
        utils: z.ZodString;
        ui: z.ZodOptional<z.ZodString>;
        lib: z.ZodOptional<z.ZodString>;
        hooks: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    registries: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        url: z.ZodString;
        params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>]>>>;
}, z.core.$strict>;
export declare const configSchema: z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    style: z.ZodString;
    rsc: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
    tsx: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
    tailwind: z.ZodObject<{
        config: z.ZodOptional<z.ZodString>;
        css: z.ZodString;
        baseColor: z.ZodString;
        cssVariables: z.ZodDefault<z.ZodBoolean>;
        prefix: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    }, z.core.$strip>;
    iconLibrary: z.ZodOptional<z.ZodString>;
    menuColor: z.ZodOptional<z.ZodDefault<z.ZodEnum<{
        default: "default";
        inverted: "inverted";
    }>>>;
    menuAccent: z.ZodOptional<z.ZodDefault<z.ZodEnum<{
        bold: "bold";
        subtle: "subtle";
    }>>>;
    aliases: z.ZodObject<{
        components: z.ZodString;
        utils: z.ZodString;
        ui: z.ZodOptional<z.ZodString>;
        lib: z.ZodOptional<z.ZodString>;
        hooks: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    registries: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        url: z.ZodString;
        params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>]>>>;
    resolvedPaths: z.ZodObject<{
        cwd: z.ZodString;
        tailwindConfig: z.ZodString;
        tailwindCss: z.ZodString;
        utils: z.ZodString;
        components: z.ZodString;
        lib: z.ZodString;
        hooks: z.ZodString;
        ui: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strict>;
export declare const workspaceConfigSchema: z.ZodRecord<z.ZodString, z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    style: z.ZodString;
    rsc: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
    tsx: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
    tailwind: z.ZodObject<{
        config: z.ZodOptional<z.ZodString>;
        css: z.ZodString;
        baseColor: z.ZodString;
        cssVariables: z.ZodDefault<z.ZodBoolean>;
        prefix: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    }, z.core.$strip>;
    iconLibrary: z.ZodOptional<z.ZodString>;
    menuColor: z.ZodOptional<z.ZodDefault<z.ZodEnum<{
        default: "default";
        inverted: "inverted";
    }>>>;
    menuAccent: z.ZodOptional<z.ZodDefault<z.ZodEnum<{
        bold: "bold";
        subtle: "subtle";
    }>>>;
    aliases: z.ZodObject<{
        components: z.ZodString;
        utils: z.ZodString;
        ui: z.ZodOptional<z.ZodString>;
        lib: z.ZodOptional<z.ZodString>;
        hooks: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    registries: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        url: z.ZodString;
        params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>]>>>;
    resolvedPaths: z.ZodObject<{
        cwd: z.ZodString;
        tailwindConfig: z.ZodString;
        tailwindCss: z.ZodString;
        utils: z.ZodString;
        components: z.ZodString;
        lib: z.ZodString;
        hooks: z.ZodString;
        ui: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strict>>;
export declare const registryItemTypeSchema: z.ZodEnum<{
    "registry:lib": "registry:lib";
    "registry:block": "registry:block";
    "registry:component": "registry:component";
    "registry:ui": "registry:ui";
    "registry:hook": "registry:hook";
    "registry:page": "registry:page";
    "registry:file": "registry:file";
    "registry:theme": "registry:theme";
    "registry:style": "registry:style";
    "registry:item": "registry:item";
    "registry:base": "registry:base";
    "registry:font": "registry:font";
    "registry:example": "registry:example";
    "registry:internal": "registry:internal";
}>;
export declare const registryItemFileSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    path: z.ZodString;
    content: z.ZodOptional<z.ZodString>;
    type: z.ZodEnum<{
        "registry:page": "registry:page";
        "registry:file": "registry:file";
    }>;
    target: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    path: z.ZodString;
    content: z.ZodOptional<z.ZodString>;
    type: z.ZodEnum<{
        "registry:lib": "registry:lib";
        "registry:block": "registry:block";
        "registry:component": "registry:component";
        "registry:ui": "registry:ui";
        "registry:hook": "registry:hook";
        "registry:theme": "registry:theme";
        "registry:style": "registry:style";
        "registry:item": "registry:item";
        "registry:base": "registry:base";
        "registry:font": "registry:font";
        "registry:example": "registry:example";
        "registry:internal": "registry:internal";
    }>;
    target: z.ZodOptional<z.ZodString>;
}, z.core.$strip>], "type">;
export declare const registryItemTailwindSchema: z.ZodObject<{
    config: z.ZodOptional<z.ZodObject<{
        content: z.ZodOptional<z.ZodArray<z.ZodString>>;
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const registryItemCssVarsSchema: z.ZodObject<{
    theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>;
export declare const registryItemCssSchema: z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>;
export declare const registryItemEnvVarsSchema: z.ZodRecord<z.ZodString, z.ZodString>;
export declare const registryItemFontSchema: z.ZodObject<{
    family: z.ZodString;
    provider: z.ZodLiteral<"google">;
    import: z.ZodString;
    variable: z.ZodString;
    weight: z.ZodOptional<z.ZodArray<z.ZodString>>;
    subsets: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export declare const registryItemCommonSchema: z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    extends: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    author: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:page": "registry:page";
            "registry:file": "registry:file";
        }>;
        target: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:lib": "registry:lib";
            "registry:block": "registry:block";
            "registry:component": "registry:component";
            "registry:ui": "registry:ui";
            "registry:hook": "registry:hook";
            "registry:theme": "registry:theme";
            "registry:style": "registry:style";
            "registry:item": "registry:item";
            "registry:base": "registry:base";
            "registry:font": "registry:font";
            "registry:example": "registry:example";
            "registry:internal": "registry:internal";
        }>;
        target: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>], "type">>>;
    tailwind: z.ZodOptional<z.ZodObject<{
        config: z.ZodOptional<z.ZodObject<{
            content: z.ZodOptional<z.ZodArray<z.ZodString>>;
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    cssVars: z.ZodOptional<z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>;
    css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
    envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    docs: z.ZodOptional<z.ZodString>;
    categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export declare const registryItemSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    extends: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    author: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:page": "registry:page";
            "registry:file": "registry:file";
        }>;
        target: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:lib": "registry:lib";
            "registry:block": "registry:block";
            "registry:component": "registry:component";
            "registry:ui": "registry:ui";
            "registry:hook": "registry:hook";
            "registry:theme": "registry:theme";
            "registry:style": "registry:style";
            "registry:item": "registry:item";
            "registry:base": "registry:base";
            "registry:font": "registry:font";
            "registry:example": "registry:example";
            "registry:internal": "registry:internal";
        }>;
        target: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>], "type">>>;
    tailwind: z.ZodOptional<z.ZodObject<{
        config: z.ZodOptional<z.ZodObject<{
            content: z.ZodOptional<z.ZodArray<z.ZodString>>;
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    cssVars: z.ZodOptional<z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>;
    css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
    envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    docs: z.ZodOptional<z.ZodString>;
    categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
    type: z.ZodLiteral<"registry:base">;
    config: z.ZodOptional<z.ZodObject<{
        $schema: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        style: z.ZodOptional<z.ZodString>;
        rsc: z.ZodOptional<z.ZodDefault<z.ZodCoercedBoolean<unknown>>>;
        tsx: z.ZodOptional<z.ZodDefault<z.ZodCoercedBoolean<unknown>>>;
        iconLibrary: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        menuColor: z.ZodOptional<z.ZodOptional<z.ZodDefault<z.ZodEnum<{
            default: "default";
            inverted: "inverted";
        }>>>>;
        menuAccent: z.ZodOptional<z.ZodOptional<z.ZodDefault<z.ZodEnum<{
            bold: "bold";
            subtle: "subtle";
        }>>>>;
        registries: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
            url: z.ZodString;
            params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strip>]>>>>;
        tailwind: z.ZodOptional<z.ZodObject<{
            config: z.ZodOptional<z.ZodOptional<z.ZodString>>;
            css: z.ZodOptional<z.ZodString>;
            baseColor: z.ZodOptional<z.ZodString>;
            cssVariables: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
            prefix: z.ZodOptional<z.ZodOptional<z.ZodDefault<z.ZodString>>>;
        }, z.core.$strip>>;
        aliases: z.ZodOptional<z.ZodObject<{
            components: z.ZodOptional<z.ZodString>;
            utils: z.ZodOptional<z.ZodString>;
            ui: z.ZodOptional<z.ZodOptional<z.ZodString>>;
            lib: z.ZodOptional<z.ZodOptional<z.ZodString>>;
            hooks: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strict>>;
}, z.core.$strip>, z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    extends: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    author: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:page": "registry:page";
            "registry:file": "registry:file";
        }>;
        target: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:lib": "registry:lib";
            "registry:block": "registry:block";
            "registry:component": "registry:component";
            "registry:ui": "registry:ui";
            "registry:hook": "registry:hook";
            "registry:theme": "registry:theme";
            "registry:style": "registry:style";
            "registry:item": "registry:item";
            "registry:base": "registry:base";
            "registry:font": "registry:font";
            "registry:example": "registry:example";
            "registry:internal": "registry:internal";
        }>;
        target: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>], "type">>>;
    tailwind: z.ZodOptional<z.ZodObject<{
        config: z.ZodOptional<z.ZodObject<{
            content: z.ZodOptional<z.ZodArray<z.ZodString>>;
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    cssVars: z.ZodOptional<z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>;
    css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
    envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    docs: z.ZodOptional<z.ZodString>;
    categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
    type: z.ZodLiteral<"registry:font">;
    font: z.ZodObject<{
        family: z.ZodString;
        provider: z.ZodLiteral<"google">;
        import: z.ZodString;
        variable: z.ZodString;
        weight: z.ZodOptional<z.ZodArray<z.ZodString>>;
        subsets: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    extends: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    author: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:page": "registry:page";
            "registry:file": "registry:file";
        }>;
        target: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:lib": "registry:lib";
            "registry:block": "registry:block";
            "registry:component": "registry:component";
            "registry:ui": "registry:ui";
            "registry:hook": "registry:hook";
            "registry:theme": "registry:theme";
            "registry:style": "registry:style";
            "registry:item": "registry:item";
            "registry:base": "registry:base";
            "registry:font": "registry:font";
            "registry:example": "registry:example";
            "registry:internal": "registry:internal";
        }>;
        target: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>], "type">>>;
    tailwind: z.ZodOptional<z.ZodObject<{
        config: z.ZodOptional<z.ZodObject<{
            content: z.ZodOptional<z.ZodArray<z.ZodString>>;
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    cssVars: z.ZodOptional<z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>;
    css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
    envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    docs: z.ZodOptional<z.ZodString>;
    categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
    type: z.ZodEnum<{
        "registry:lib": "registry:lib";
        "registry:block": "registry:block";
        "registry:component": "registry:component";
        "registry:ui": "registry:ui";
        "registry:hook": "registry:hook";
        "registry:page": "registry:page";
        "registry:file": "registry:file";
        "registry:theme": "registry:theme";
        "registry:style": "registry:style";
        "registry:item": "registry:item";
        "registry:example": "registry:example";
        "registry:internal": "registry:internal";
    }>;
}, z.core.$strip>], "type">;
export type RegistryItem = z.infer<typeof registryItemSchema>;
export type RegistryBaseItem = Extract<RegistryItem, {
    type: "registry:base";
}>;
export type RegistryFontItem = Extract<RegistryItem, {
    type: "registry:font";
}>;
export declare const registrySchema: z.ZodObject<{
    name: z.ZodString;
    homepage: z.ZodString;
    items: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        $schema: z.ZodOptional<z.ZodString>;
        extends: z.ZodOptional<z.ZodString>;
        name: z.ZodString;
        title: z.ZodOptional<z.ZodString>;
        author: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            path: z.ZodString;
            content: z.ZodOptional<z.ZodString>;
            type: z.ZodEnum<{
                "registry:page": "registry:page";
                "registry:file": "registry:file";
            }>;
            target: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            path: z.ZodString;
            content: z.ZodOptional<z.ZodString>;
            type: z.ZodEnum<{
                "registry:lib": "registry:lib";
                "registry:block": "registry:block";
                "registry:component": "registry:component";
                "registry:ui": "registry:ui";
                "registry:hook": "registry:hook";
                "registry:theme": "registry:theme";
                "registry:style": "registry:style";
                "registry:item": "registry:item";
                "registry:base": "registry:base";
                "registry:font": "registry:font";
                "registry:example": "registry:example";
                "registry:internal": "registry:internal";
            }>;
            target: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>], "type">>>;
        tailwind: z.ZodOptional<z.ZodObject<{
            config: z.ZodOptional<z.ZodObject<{
                content: z.ZodOptional<z.ZodArray<z.ZodString>>;
                theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
                plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        cssVars: z.ZodOptional<z.ZodObject<{
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strip>>;
        css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
        envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        docs: z.ZodOptional<z.ZodString>;
        categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
        type: z.ZodLiteral<"registry:base">;
        config: z.ZodOptional<z.ZodObject<{
            $schema: z.ZodOptional<z.ZodOptional<z.ZodString>>;
            style: z.ZodOptional<z.ZodString>;
            rsc: z.ZodOptional<z.ZodDefault<z.ZodCoercedBoolean<unknown>>>;
            tsx: z.ZodOptional<z.ZodDefault<z.ZodCoercedBoolean<unknown>>>;
            iconLibrary: z.ZodOptional<z.ZodOptional<z.ZodString>>;
            menuColor: z.ZodOptional<z.ZodOptional<z.ZodDefault<z.ZodEnum<{
                default: "default";
                inverted: "inverted";
            }>>>>;
            menuAccent: z.ZodOptional<z.ZodOptional<z.ZodDefault<z.ZodEnum<{
                bold: "bold";
                subtle: "subtle";
            }>>>>;
            registries: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
                url: z.ZodString;
                params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
                headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            }, z.core.$strip>]>>>>;
            tailwind: z.ZodOptional<z.ZodObject<{
                config: z.ZodOptional<z.ZodOptional<z.ZodString>>;
                css: z.ZodOptional<z.ZodString>;
                baseColor: z.ZodOptional<z.ZodString>;
                cssVariables: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
                prefix: z.ZodOptional<z.ZodOptional<z.ZodDefault<z.ZodString>>>;
            }, z.core.$strip>>;
            aliases: z.ZodOptional<z.ZodObject<{
                components: z.ZodOptional<z.ZodString>;
                utils: z.ZodOptional<z.ZodString>;
                ui: z.ZodOptional<z.ZodOptional<z.ZodString>>;
                lib: z.ZodOptional<z.ZodOptional<z.ZodString>>;
                hooks: z.ZodOptional<z.ZodOptional<z.ZodString>>;
            }, z.core.$strip>>;
        }, z.core.$strict>>;
    }, z.core.$strip>, z.ZodObject<{
        $schema: z.ZodOptional<z.ZodString>;
        extends: z.ZodOptional<z.ZodString>;
        name: z.ZodString;
        title: z.ZodOptional<z.ZodString>;
        author: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            path: z.ZodString;
            content: z.ZodOptional<z.ZodString>;
            type: z.ZodEnum<{
                "registry:page": "registry:page";
                "registry:file": "registry:file";
            }>;
            target: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            path: z.ZodString;
            content: z.ZodOptional<z.ZodString>;
            type: z.ZodEnum<{
                "registry:lib": "registry:lib";
                "registry:block": "registry:block";
                "registry:component": "registry:component";
                "registry:ui": "registry:ui";
                "registry:hook": "registry:hook";
                "registry:theme": "registry:theme";
                "registry:style": "registry:style";
                "registry:item": "registry:item";
                "registry:base": "registry:base";
                "registry:font": "registry:font";
                "registry:example": "registry:example";
                "registry:internal": "registry:internal";
            }>;
            target: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>], "type">>>;
        tailwind: z.ZodOptional<z.ZodObject<{
            config: z.ZodOptional<z.ZodObject<{
                content: z.ZodOptional<z.ZodArray<z.ZodString>>;
                theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
                plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        cssVars: z.ZodOptional<z.ZodObject<{
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strip>>;
        css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
        envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        docs: z.ZodOptional<z.ZodString>;
        categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
        type: z.ZodLiteral<"registry:font">;
        font: z.ZodObject<{
            family: z.ZodString;
            provider: z.ZodLiteral<"google">;
            import: z.ZodString;
            variable: z.ZodString;
            weight: z.ZodOptional<z.ZodArray<z.ZodString>>;
            subsets: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>;
    }, z.core.$strip>, z.ZodObject<{
        $schema: z.ZodOptional<z.ZodString>;
        extends: z.ZodOptional<z.ZodString>;
        name: z.ZodString;
        title: z.ZodOptional<z.ZodString>;
        author: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            path: z.ZodString;
            content: z.ZodOptional<z.ZodString>;
            type: z.ZodEnum<{
                "registry:page": "registry:page";
                "registry:file": "registry:file";
            }>;
            target: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            path: z.ZodString;
            content: z.ZodOptional<z.ZodString>;
            type: z.ZodEnum<{
                "registry:lib": "registry:lib";
                "registry:block": "registry:block";
                "registry:component": "registry:component";
                "registry:ui": "registry:ui";
                "registry:hook": "registry:hook";
                "registry:theme": "registry:theme";
                "registry:style": "registry:style";
                "registry:item": "registry:item";
                "registry:base": "registry:base";
                "registry:font": "registry:font";
                "registry:example": "registry:example";
                "registry:internal": "registry:internal";
            }>;
            target: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>], "type">>>;
        tailwind: z.ZodOptional<z.ZodObject<{
            config: z.ZodOptional<z.ZodObject<{
                content: z.ZodOptional<z.ZodArray<z.ZodString>>;
                theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
                plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        cssVars: z.ZodOptional<z.ZodObject<{
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strip>>;
        css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
        envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        docs: z.ZodOptional<z.ZodString>;
        categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
        type: z.ZodEnum<{
            "registry:lib": "registry:lib";
            "registry:block": "registry:block";
            "registry:component": "registry:component";
            "registry:ui": "registry:ui";
            "registry:hook": "registry:hook";
            "registry:page": "registry:page";
            "registry:file": "registry:file";
            "registry:theme": "registry:theme";
            "registry:style": "registry:style";
            "registry:item": "registry:item";
            "registry:example": "registry:example";
            "registry:internal": "registry:internal";
        }>;
    }, z.core.$strip>], "type">>;
}, z.core.$strip>;
export type Registry = z.infer<typeof registrySchema>;
export declare const registryIndexSchema: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    extends: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    author: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:page": "registry:page";
            "registry:file": "registry:file";
        }>;
        target: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:lib": "registry:lib";
            "registry:block": "registry:block";
            "registry:component": "registry:component";
            "registry:ui": "registry:ui";
            "registry:hook": "registry:hook";
            "registry:theme": "registry:theme";
            "registry:style": "registry:style";
            "registry:item": "registry:item";
            "registry:base": "registry:base";
            "registry:font": "registry:font";
            "registry:example": "registry:example";
            "registry:internal": "registry:internal";
        }>;
        target: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>], "type">>>;
    tailwind: z.ZodOptional<z.ZodObject<{
        config: z.ZodOptional<z.ZodObject<{
            content: z.ZodOptional<z.ZodArray<z.ZodString>>;
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    cssVars: z.ZodOptional<z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>;
    css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
    envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    docs: z.ZodOptional<z.ZodString>;
    categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
    type: z.ZodLiteral<"registry:base">;
    config: z.ZodOptional<z.ZodObject<{
        $schema: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        style: z.ZodOptional<z.ZodString>;
        rsc: z.ZodOptional<z.ZodDefault<z.ZodCoercedBoolean<unknown>>>;
        tsx: z.ZodOptional<z.ZodDefault<z.ZodCoercedBoolean<unknown>>>;
        iconLibrary: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        menuColor: z.ZodOptional<z.ZodOptional<z.ZodDefault<z.ZodEnum<{
            default: "default";
            inverted: "inverted";
        }>>>>;
        menuAccent: z.ZodOptional<z.ZodOptional<z.ZodDefault<z.ZodEnum<{
            bold: "bold";
            subtle: "subtle";
        }>>>>;
        registries: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
            url: z.ZodString;
            params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strip>]>>>>;
        tailwind: z.ZodOptional<z.ZodObject<{
            config: z.ZodOptional<z.ZodOptional<z.ZodString>>;
            css: z.ZodOptional<z.ZodString>;
            baseColor: z.ZodOptional<z.ZodString>;
            cssVariables: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
            prefix: z.ZodOptional<z.ZodOptional<z.ZodDefault<z.ZodString>>>;
        }, z.core.$strip>>;
        aliases: z.ZodOptional<z.ZodObject<{
            components: z.ZodOptional<z.ZodString>;
            utils: z.ZodOptional<z.ZodString>;
            ui: z.ZodOptional<z.ZodOptional<z.ZodString>>;
            lib: z.ZodOptional<z.ZodOptional<z.ZodString>>;
            hooks: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strict>>;
}, z.core.$strip>, z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    extends: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    author: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:page": "registry:page";
            "registry:file": "registry:file";
        }>;
        target: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:lib": "registry:lib";
            "registry:block": "registry:block";
            "registry:component": "registry:component";
            "registry:ui": "registry:ui";
            "registry:hook": "registry:hook";
            "registry:theme": "registry:theme";
            "registry:style": "registry:style";
            "registry:item": "registry:item";
            "registry:base": "registry:base";
            "registry:font": "registry:font";
            "registry:example": "registry:example";
            "registry:internal": "registry:internal";
        }>;
        target: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>], "type">>>;
    tailwind: z.ZodOptional<z.ZodObject<{
        config: z.ZodOptional<z.ZodObject<{
            content: z.ZodOptional<z.ZodArray<z.ZodString>>;
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    cssVars: z.ZodOptional<z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>;
    css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
    envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    docs: z.ZodOptional<z.ZodString>;
    categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
    type: z.ZodLiteral<"registry:font">;
    font: z.ZodObject<{
        family: z.ZodString;
        provider: z.ZodLiteral<"google">;
        import: z.ZodString;
        variable: z.ZodString;
        weight: z.ZodOptional<z.ZodArray<z.ZodString>>;
        subsets: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    extends: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    author: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:page": "registry:page";
            "registry:file": "registry:file";
        }>;
        target: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:lib": "registry:lib";
            "registry:block": "registry:block";
            "registry:component": "registry:component";
            "registry:ui": "registry:ui";
            "registry:hook": "registry:hook";
            "registry:theme": "registry:theme";
            "registry:style": "registry:style";
            "registry:item": "registry:item";
            "registry:base": "registry:base";
            "registry:font": "registry:font";
            "registry:example": "registry:example";
            "registry:internal": "registry:internal";
        }>;
        target: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>], "type">>>;
    tailwind: z.ZodOptional<z.ZodObject<{
        config: z.ZodOptional<z.ZodObject<{
            content: z.ZodOptional<z.ZodArray<z.ZodString>>;
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    cssVars: z.ZodOptional<z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>;
    css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
    envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    docs: z.ZodOptional<z.ZodString>;
    categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
    type: z.ZodEnum<{
        "registry:lib": "registry:lib";
        "registry:block": "registry:block";
        "registry:component": "registry:component";
        "registry:ui": "registry:ui";
        "registry:hook": "registry:hook";
        "registry:page": "registry:page";
        "registry:file": "registry:file";
        "registry:theme": "registry:theme";
        "registry:style": "registry:style";
        "registry:item": "registry:item";
        "registry:example": "registry:example";
        "registry:internal": "registry:internal";
    }>;
}, z.core.$strip>], "type">>;
export declare const stylesSchema: z.ZodArray<z.ZodObject<{
    name: z.ZodString;
    label: z.ZodString;
}, z.core.$strip>>;
export declare const iconsSchema: z.ZodRecord<z.ZodString, z.ZodRecord<z.ZodString, z.ZodString>>;
export declare const registryBaseColorSchema: z.ZodObject<{
    inlineColors: z.ZodObject<{
        light: z.ZodRecord<z.ZodString, z.ZodString>;
        dark: z.ZodRecord<z.ZodString, z.ZodString>;
    }, z.core.$strip>;
    cssVars: z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>;
    cssVarsV4: z.ZodOptional<z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>;
    inlineColorsTemplate: z.ZodString;
    cssVarsTemplate: z.ZodString;
}, z.core.$strip>;
export declare const registryResolvedItemsTreeSchema: z.ZodObject<{
    devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    tailwind: z.ZodOptional<z.ZodObject<{
        config: z.ZodOptional<z.ZodObject<{
            content: z.ZodOptional<z.ZodArray<z.ZodString>>;
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:page": "registry:page";
            "registry:file": "registry:file";
        }>;
        target: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        path: z.ZodString;
        content: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<{
            "registry:lib": "registry:lib";
            "registry:block": "registry:block";
            "registry:component": "registry:component";
            "registry:ui": "registry:ui";
            "registry:hook": "registry:hook";
            "registry:theme": "registry:theme";
            "registry:style": "registry:style";
            "registry:item": "registry:item";
            "registry:base": "registry:base";
            "registry:font": "registry:font";
            "registry:example": "registry:example";
            "registry:internal": "registry:internal";
        }>;
        target: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>], "type">>>;
    css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
    cssVars: z.ZodOptional<z.ZodObject<{
        theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>;
    envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    docs: z.ZodOptional<z.ZodString>;
    fonts: z.ZodOptional<z.ZodArray<z.ZodObject<{
        $schema: z.ZodOptional<z.ZodString>;
        extends: z.ZodOptional<z.ZodString>;
        name: z.ZodString;
        title: z.ZodOptional<z.ZodString>;
        author: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        devDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        registryDependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
        files: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            path: z.ZodString;
            content: z.ZodOptional<z.ZodString>;
            type: z.ZodEnum<{
                "registry:page": "registry:page";
                "registry:file": "registry:file";
            }>;
            target: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            path: z.ZodString;
            content: z.ZodOptional<z.ZodString>;
            type: z.ZodEnum<{
                "registry:lib": "registry:lib";
                "registry:block": "registry:block";
                "registry:component": "registry:component";
                "registry:ui": "registry:ui";
                "registry:hook": "registry:hook";
                "registry:theme": "registry:theme";
                "registry:style": "registry:style";
                "registry:item": "registry:item";
                "registry:base": "registry:base";
                "registry:font": "registry:font";
                "registry:example": "registry:example";
                "registry:internal": "registry:internal";
            }>;
            target: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>], "type">>>;
        tailwind: z.ZodOptional<z.ZodObject<{
            config: z.ZodOptional<z.ZodObject<{
                content: z.ZodOptional<z.ZodArray<z.ZodString>>;
                theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
                plugins: z.ZodOptional<z.ZodArray<z.ZodString>>;
            }, z.core.$strip>>;
        }, z.core.$strip>>;
        cssVars: z.ZodOptional<z.ZodObject<{
            theme: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            light: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            dark: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strip>>;
        css: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodType<any, unknown, z.core.$ZodTypeInternals<any, unknown>>>>;
        envVars: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        docs: z.ZodOptional<z.ZodString>;
        categories: z.ZodOptional<z.ZodArray<z.ZodString>>;
        type: z.ZodLiteral<"registry:font">;
        font: z.ZodObject<{
            family: z.ZodString;
            provider: z.ZodLiteral<"google">;
            import: z.ZodString;
            variable: z.ZodString;
            weight: z.ZodOptional<z.ZodArray<z.ZodString>>;
            subsets: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const searchResultItemSchema: z.ZodObject<{
    name: z.ZodString;
    type: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    registry: z.ZodString;
    addCommandArgument: z.ZodString;
}, z.core.$strip>;
export declare const searchResultsSchema: z.ZodObject<{
    pagination: z.ZodObject<{
        total: z.ZodNumber;
        offset: z.ZodNumber;
        limit: z.ZodNumber;
        hasMore: z.ZodBoolean;
    }, z.core.$strip>;
    items: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        registry: z.ZodString;
        addCommandArgument: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const registriesIndexSchema: z.ZodRecord<z.ZodString, z.ZodString>;
export declare const presetSchema: z.ZodObject<{
    name: z.ZodString;
    title: z.ZodString;
    description: z.ZodString;
    base: z.ZodString;
    style: z.ZodString;
    baseColor: z.ZodString;
    theme: z.ZodString;
    iconLibrary: z.ZodString;
    font: z.ZodString;
    menuAccent: z.ZodEnum<{
        bold: "bold";
        subtle: "subtle";
    }>;
    menuColor: z.ZodEnum<{
        default: "default";
        inverted: "inverted";
    }>;
    radius: z.ZodString;
}, z.core.$strip>;
export type Preset = z.infer<typeof presetSchema>;
export declare const configJsonSchema: z.ZodObject<{
    presets: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        title: z.ZodString;
        description: z.ZodString;
        base: z.ZodString;
        style: z.ZodString;
        baseColor: z.ZodString;
        theme: z.ZodString;
        iconLibrary: z.ZodString;
        font: z.ZodString;
        menuAccent: z.ZodEnum<{
            bold: "bold";
            subtle: "subtle";
        }>;
        menuColor: z.ZodEnum<{
            default: "default";
            inverted: "inverted";
        }>;
        radius: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type ConfigJson = z.infer<typeof configJsonSchema>;
