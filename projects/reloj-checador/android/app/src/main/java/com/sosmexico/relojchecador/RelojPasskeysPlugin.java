package com.sosmexico.relojchecador;

import android.os.CancellationSignal;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.credentials.CreateCredentialResponse;
import androidx.credentials.CreatePublicKeyCredentialRequest;
import androidx.credentials.CreatePublicKeyCredentialResponse;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.GetPublicKeyCredentialOption;
import androidx.credentials.PublicKeyCredential;
import androidx.credentials.exceptions.CreateCredentialException;
import androidx.credentials.exceptions.GetCredentialException;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONException;

import java.util.Collections;

@CapacitorPlugin(name = "RelojPasskeys")
public class RelojPasskeysPlugin extends Plugin {
    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject result = new JSObject();
        result.put("available", true);
        call.resolve(result);
    }

    @PluginMethod
    public void createPasskey(PluginCall call) {
        final String requestJson;
        try {
            requestJson = getOptionsJson(call);
            CreatePublicKeyCredentialRequest request = new CreatePublicKeyCredentialRequest(
                requestJson,
                null,
                false,
                null,
                null,
                false
            );
            CredentialManager.create(getContext()).createCredentialAsync(
                getActivity(),
                request,
                new CancellationSignal(),
                ContextCompat.getMainExecutor(getContext()),
                new CredentialManagerCallback<CreateCredentialResponse, CreateCredentialException>() {
                    @Override
                    public void onResult(@NonNull CreateCredentialResponse response) {
                        if (!(response instanceof CreatePublicKeyCredentialResponse)) {
                            call.reject("Android no devolvió una respuesta de registro de passkey.");
                            return;
                        }
                        resolveResponse(call,
                            ((CreatePublicKeyCredentialResponse) response).getRegistrationResponseJson());
                    }

                    @Override
                    public void onError(@NonNull CreateCredentialException error) {
                        call.reject(error.getMessage() == null
                            ? "No se pudo registrar la passkey."
                            : error.getMessage(), error);
                    }
                }
            );
        } catch (JSONException | IllegalArgumentException error) {
            call.reject("Las opciones de registro de passkey no son válidas.", error);
        } catch (RuntimeException error) {
            call.reject("No se pudo iniciar el registro de passkey.", error);
        }
    }

    @PluginMethod
    public void getPasskey(PluginCall call) {
        final String requestJson;
        try {
            requestJson = getOptionsJson(call);
            GetPublicKeyCredentialOption option = new GetPublicKeyCredentialOption(
                requestJson,
                null,
                Collections.emptySet()
            );
            GetCredentialRequest request = new GetCredentialRequest.Builder()
                .addCredentialOption(option)
                .build();
            CredentialManager.create(getContext()).getCredentialAsync(
                getActivity(),
                request,
                new CancellationSignal(),
                ContextCompat.getMainExecutor(getContext()),
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override
                    public void onResult(@NonNull GetCredentialResponse response) {
                        if (!(response.getCredential() instanceof PublicKeyCredential)) {
                            call.reject("Android no devolvió una respuesta de autenticación de passkey.");
                            return;
                        }
                        resolveResponse(call,
                            ((PublicKeyCredential) response.getCredential()).getAuthenticationResponseJson());
                    }

                    @Override
                    public void onError(@NonNull GetCredentialException error) {
                        call.reject(error.getMessage() == null
                            ? "No se pudo autenticar con la passkey."
                            : error.getMessage(), error);
                    }
                }
            );
        } catch (JSONException | IllegalArgumentException error) {
            call.reject("Las opciones de acceso con passkey no son válidas.", error);
        } catch (RuntimeException error) {
            call.reject("No se pudo iniciar el acceso con passkey.", error);
        }
    }

    private String getOptionsJson(PluginCall call) throws JSONException {
        JSObject options = call.getObject("options");
        if (options == null || options.length() == 0) {
            throw new IllegalArgumentException("Faltan las opciones WebAuthn.");
        }
        return options.toString();
    }

    private void resolveResponse(PluginCall call, String responseJson) {
        JSObject result = new JSObject();
        result.put("responseJson", responseJson);
        call.resolve(result);
    }
}
