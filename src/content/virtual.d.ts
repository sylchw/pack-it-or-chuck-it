declare module "virtual:content" {
  const content: import("./types").Content;
  export default content;
  export const activePack: import("./types").PackId | null;
}
