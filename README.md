
## setup
firebase.tools https://firebase.google.com/docs/cli#install_the_firebase_cli
yarn
dotenv-cli  https://www.npmjs.com/package/dotenv-cli
docker (only for manual deployment)
## Installation
```bash
firebase login
firebase init emulators #https://firebase.google.com/docs/emulator-suite/install_and_configure#install_the_local_emulator_suite

$ yarn install
```

## Running the app
```bash
$ yarn emulator
$ yarn env:set

$ yarn start:dev
```

## Deployment and Publishing
### automated (CICD)
push code to main branch and gcloud build will deploy automatically
### manual
```bash
docker rmi vlab-be
docker build -t vlab-be .
docker tag vlab-be gcr.io/cerebro-vlab/vlab-be
gcloud builds submit --tag gcr.io/cerebro-vlab/vlab-be --project cerebro-vlab

```