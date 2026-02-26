FROM node:22.12.0

RUN mkdir -p /home/app

COPY . /home/app

EXPOSE 4200

CMD ["node","/home/app/index.js"]
