import type { ValidatorInput } from "./warp.client.ts";

export interface ApplicationConfig {
	port: number;
	onStart?: () => void;
	routers: RouterConfig[];
}

export interface RouterConfig {
	endpoints: EndpointConfig[];
}

export interface EndpointConfig {
	path: string;
	method: Method;
	validator?: ValidatorInput;
	handler: HandlerFunction;
}

export interface Context<Params = any, Query = any, Body = any> {
	params: Params;
	query: Query;
	body: Body;

	res: EndpointResponseHandler;
}

export type EndpointResponseHandler = (
	data: any,
	options?: EndpointResponseOptions,
) => { data: any; options: EndpointResponseOptions };
export type EndpointResponseOptions = {
	type?: "json";
	code?: number;
	headers?: any[];
};

export type EndpointsRegistryItem = {
	method: Method;
	path: string;
	segments: string[];
	handler: HandlerFunction;
};

export type HandlerFunction = (ctx: Context) => { data: any; options: EndpointResponseOptions };

export type EndpointsRegistry = EndpointsRegistryItem[];

export type Method = "get" | "post" | "put" | "delete" | "patch";
