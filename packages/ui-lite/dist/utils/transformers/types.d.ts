import type { SourceFile } from "ts-morph";
export type TransformConfig = {
    iconLibrary?: string;
    menuColor?: string;
    style?: string;
};
export type TransformOpts = {
    filename: string;
    raw: string;
    config: TransformConfig;
};
export type Transformer<Output = SourceFile> = (opts: TransformOpts & {
    sourceFile: SourceFile;
}) => Promise<Output>;
