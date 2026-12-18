package com.sosmexico.relojchecador;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(RelojPasskeysPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
