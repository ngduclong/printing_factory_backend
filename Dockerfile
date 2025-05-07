FROM node:22-alpine AS build
WORKDIR /project
COPY package*.json .
RUN npm install --force
COPY . .
FROM node:22-alpine
RUN apk add --no-cache git tzdata && \
    cp /usr/share/zoneinfo/Asia/Ho_Chi_Minh /etc/localtime && \
    echo "Asia/Ho_Chi_Minh" > /etc/timezone
WORKDIR /project
COPY --from=build /project /project
COPY --from=build /usr/local/lib/node_modules /usr/local/lib/node_modules
COPY --from=build /usr/local/bin /usr/local/bin
EXPOSE 4200
CMD ["npm", "run", "start"]
